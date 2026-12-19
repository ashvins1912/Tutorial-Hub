import java.io.*;
import java.util.*;

public class Optimal {
    static int[] solve(int[] nums) {
        int[] out = nums.clone();
        if (out.length == 0) return out;
        int m = 0;
        for (int x : out) m = Math.max(m, x);
        for (int exp = 1; m / exp > 0; exp *= 10) {
            List<List<Integer>> buckets = new ArrayList<>();
            for (int d = 0; d < 10; d++) buckets.add(new ArrayList<>());
            for (int x : out) buckets.get((x / exp) % 10).add(x);
            int k = 0;
            for (List<Integer> bucket : buckets) for (int x : bucket) out[k++] = x;
        }
        return out;
    }

    static int[] ints(String s) {
        s = s.trim();
        if (s.isEmpty()) return new int[0];
        String[] p = s.split(",");
        int[] a = new int[p.length];
        for (int i = 0; i < p.length; i++) a[i] = Integer.parseInt(p[i].trim());
        return a;
    }

    static String format(int[] v) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < v.length; i++) { if (i > 0) sb.append(','); sb.append(v[i]); }
        return sb.toString();
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder out = new StringBuilder();
        String line;
        while ((line = br.readLine()) != null) {
            String[] f = line.split(";", -1);
            out.append(format(solve(ints(f[0])))).append('\n');
        }
        System.out.print(out);
    }
}
