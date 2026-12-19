import java.io.*;
import java.util.*;

public class Optimal {
    static int[] solve(int[] nums) {
        int[] st = new int[nums.length];
        int top = 0;
        for (int x : nums) {
            boolean alive = true;
            while (alive && x < 0 && top > 0 && st[top - 1] > 0) {
                int t = st[top - 1];
                if (t < -x) top--;
                else if (t == -x) { top--; alive = false; }
                else alive = false;
            }
            if (alive) st[top++] = x;
        }
        return Arrays.copyOf(st, top);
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
