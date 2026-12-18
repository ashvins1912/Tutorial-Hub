import java.io.*;
import java.util.*;

public class Brute {
    static boolean solve(int[] nums, int g) {
        ArrayList<Integer> a = new ArrayList<>();
        for (int x : nums) a.add(x);
        Collections.sort(a);
        while (!a.isEmpty()) {
            int first = a.get(0);
            for (int k = 0; k < g; k++) {
                int idx = a.indexOf(first + k);
                if (idx < 0) return false;
                a.remove(idx);
            }
        }
        return true;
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
            out.append(String.valueOf(solve(ints(f[0]), Integer.parseInt(f[1].trim())))).append('\n');
        }
        System.out.print(out);
    }
}
