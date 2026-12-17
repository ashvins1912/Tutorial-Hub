import java.io.*;
import java.util.*;

public class Brute {
    static int[] solve(int[] nums) {
        TreeSet<Integer> result = new TreeSet<>();
        for (int x : nums) {
            int count = 0;
            for (int y : nums) if (y == x) count++;
            if (3 * count > nums.length) result.add(x);
        }
        int[] out = new int[result.size()];
        int k = 0;
        for (int v : result) out[k++] = v;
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
        while ((line = br.readLine()) != null) out.append(format(solve(ints(line.split(";", -1)[0])))).append('\n');
        System.out.print(out);
    }
}
